const worth = 700, held = 3, every = 10

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

const turnOf = (command) => +command.split(' ').at(-4)

export const createSnapshots = (store, open) => {
  let writing = Promise.resolve()
  const later = (work) => writing = writing.then(work).catch((error) => console.warn('The game state was not kept:', error.message))
  const packed = async (count, last, image) => ({ count, last, data: await through(image, new CompressionStream('gzip')) })
  const marks = async () => await store.get('files', 'marks') ?? []
  const unmark = async ({ id, counts }) => {
    for (const count of counts) await store.del('files', `mark:${id}:${count}`)
  }
  return {
    mark(run, engine, count) {
      const last = run.commands[count - 1], turn = turnOf(last)
      if (turn % every || count < 2 || turnOf(run.commands[count - 2]) === turn) return
      const id = run.id, image = engine.image()
      later(async () => {
        await store.put('files', `mark:${id}:${count}`, await packed(count, last, image))
        const all = await marks(), mine = all.find((row) => row.id === id) ?? { id, counts: [] }
        if (!mine.counts.includes(count)) mine.counts.push(count)
        const rows = [mine, ...all.filter((row) => row.id !== id)]
        for (const old of rows.slice(held)) await unmark(old)
        await store.put('files', 'marks', rows.slice(0, held))
      })
    },
    keep(run) {
      if (!(run.spent >= worth)) return
      run.spent = 0
      const last = run.commands.at(-1), id = run.id, count = run.commands.length, image = run.engine.image()
      later(async () => {
        await store.put('files', `state:${id}`, await packed(count, last, image))
        const ids = [id, ...(await store.get('files', 'states') ?? []).filter((other) => other !== id)]
        for (const old of ids.slice(held)) await store.del('files', `state:${old}`)
        await store.put('files', 'states', ids.slice(0, held))
      })
    },
    async restore(run) {
      await writing
      const ids = [run.id, run.setup.from?.run], kept = (await marks()).filter((row) => ids.includes(row.id))
      const places = [`state:${run.id}`, ...kept.flatMap(({ id, counts }) => counts.filter((count) => count <= run.commands.length).sort((a, b) => b - a).map((count) => `mark:${id}:${count}`))]
      let row
      for (const place of places) {
        const found = await store.get('files', place)
        if (found && run.commands[found.count - 1] === found.last && !(row?.count >= found.count)) row = found
      }
      if (!row) return null
      try {
        const engine = await open()
        engine.restore((await through(row.data, new DecompressionStream('gzip'))).buffer)
        const state = JSON.parse(await engine.line('full')), words = row.last.split(' ')
        if (state.turn !== +words.at(-4) || state.hash !== words.at(-3)) return null
        return { engine, count: row.count }
      } catch (error) {
        console.warn('The kept game state could not be read:', error.message)
        return null
      }
    },
    drop: (id) => later(async () => {
      await store.del('files', `state:${id}`)
      const all = await marks(), mine = all.find((row) => row.id === id)
      if (!mine) return
      await unmark(mine)
      await store.put('files', 'marks', all.filter((row) => row !== mine))
    }),
  }
}
